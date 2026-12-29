import Header from "./Header";
import Footer from "./Footer";

export default function Layout({
  children,
  theme = "red",
  pageTitle,
  showTop = false,
}) {
  const bg = {
    red: "bg-brandRed text-white",
    light: "bg-brandOffWhite text-[#111111]",
    dark: "bg-brandBlack text-white",
  }[theme];

  return (
    <div className={`min-h-screen flex flex-col justify-between ${bg}`}>
      <Header pageTitle={pageTitle} darkText={theme === "light"} />
      <main
        key={pageTitle}
        className="flex-grow flex flex-col justify-center page-enter"
      >
        {children}
      </main>
      <Footer darkText={theme === "light"} showTop={showTop} />
    </div>
  );
}