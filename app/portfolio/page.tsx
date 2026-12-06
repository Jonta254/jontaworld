import { routeMetadata } from "@/content/metadata";
import { ProjectShowcase } from "../components/showcase/ProjectShowcase";
import styles from "./portfolio.module.css";

export const metadata = routeMetadata("Work", "Explore websites and applications across reading, research, school operations, learning and trade tools, with case studies and clearly labelled previews.", "/portfolio");

export default function PortfolioPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Selected work</p>
        <h1 className={styles.title}>Work</h1>
        <p className={styles.lede}>
          Websites and applications for learning, research, and everyday
          operations. Explore the products and the decisions behind each build.
        </p>
      </header>

      <ProjectShowcase />
    </div>
  );
}
