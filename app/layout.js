// app/layout.js
import "./globals.css";

export const metadata = {
  title: "Inventory App",
  description: "Simple inventory & sales tracker",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
