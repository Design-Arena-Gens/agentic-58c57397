import './globals.css';

export const metadata = {
  title: 'Hogwarts Arcane Trials',
  description: 'Embark on a spellbinding wizard duel adventure set in the wizarding world.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
