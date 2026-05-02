import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { fetchNews } from './services/ingestion.service';
import { isImportant } from './utils/filter';
import { detectCompany } from './utils/detectCompany';
import { processAlerts } from './services/alert.service';
import { supabase } from './database/supabase';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const frontendOrigins = process.env.FRONTEND_URL?.split(',').map((origin) =>
    origin.trim(),
  );

  app.enableCors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      const isConfiguredOrigin = frontendOrigins?.includes(origin);
      const isLocalFrontend = /^http:\/\/localhost:30\d{2}$/.test(origin);

      callback(null, Boolean(isConfiguredOrigin || isLocalFrontend));
    },
  });
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();

async function runPipeline() {
  const articles = await fetchNews();
  console.log('Fetched articles:', articles.length);

  let importantCount = 0;
  let detectedCompanyCount = 0;
  let insertedEventCount = 0;
  let matchedUserCount = 0;
  let insertedAlertCount = 0;
  let duplicateAlertCount = 0;

  for (const article of articles) {
    const articleText = `${article.title} ${article.description ?? ''}`;

    if (!isImportant(articleText)) continue;
    importantCount += 1;

    const company = detectCompany(articleText);
    if (!company) continue;
    detectedCompanyCount += 1;

    const eventPayload = {
      title: article.title,
      content: article.description,
      company,
    };

    console.log('Attempting event insert:', eventPayload);

    const { error } = await supabase.from('events').insert([eventPayload]);

    if (error) {
      console.error('Failed to insert event:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      continue;
    }

    insertedEventCount += 1;
    console.log('Inserted event for:', company);

    const alertResult = await processAlerts({
      company,
      title: article.title,
      content: article.description,
    });

    matchedUserCount += alertResult.matchedUsers;
    insertedAlertCount += alertResult.insertedAlerts;
    duplicateAlertCount += alertResult.duplicateAlerts;
  }

  console.log('Pipeline summary:', {
    fetched: articles.length,
    important: importantCount,
    companiesDetected: detectedCompanyCount,
    eventsInserted: insertedEventCount,
    matchedUsers: matchedUserCount,
    alertsInserted: insertedAlertCount,
    duplicateAlertsSkipped: duplicateAlertCount,
  });
}

void runPipeline();

setInterval(
  () => {
    void runPipeline();
  },
  5 * 60 * 1000,
);
