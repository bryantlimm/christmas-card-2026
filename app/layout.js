import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "./globals.css";
import Decor from "./Decor";

export const metadata = {
  title: "Merry Christmas!",
  description: "A little Christmas card, just for you",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Decor />
        {children}
      </body>
    </html>
  );
}
