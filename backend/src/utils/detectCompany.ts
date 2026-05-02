const companies: string[] = ['Tesla', 'Apple', 'Reliance'];

export function detectCompany(text: string) {
  const normalizedText = text.toLowerCase();
  return companies.find((company) =>
    normalizedText.includes(company.toLowerCase()),
  );
}
