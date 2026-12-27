import Navbar from "../Navbar/Navbar";
import styles from "./Layout.module.css";

const Layout = ({ children, wide = false }) => {
  return (
    <div className={styles.shell}>
      <Navbar />
      <main className={`${styles.main} ${wide ? styles.mainWide : ""}`}>{children}</main>
    </div>
  );
};

export default Layout;
