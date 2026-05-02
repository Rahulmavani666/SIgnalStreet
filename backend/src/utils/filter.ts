export function isImportant(text: string) {
  const keywords: string[] = [
    'acquisition',
    'bankruptcy',
    'billion',
    'crash',
    'earnings',
    'forecast',
    'fraud',
    'guidance',
    'investigation',
    'lawsuit',
    'merger',
    'profit',
    'recall',
    'revenue',
    'war',
  ];

  return keywords.some((keyword) => text.toLowerCase().includes(keyword));
}
