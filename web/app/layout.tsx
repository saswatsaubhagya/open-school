import "./style.css";
export const metadata = {
  title: "Open School · Study desk",
  description: "Read, practise and revisit your lessons.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
