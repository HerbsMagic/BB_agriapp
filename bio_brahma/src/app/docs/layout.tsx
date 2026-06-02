import { Footer, Layout, Navbar } from 'nextra-theme-docs';
import 'nextra-theme-docs/style.css';

export default async function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navbar = <Navbar logo={<span>BioBrahma Documentation</span>} />;
  const footer = <Footer>BioBrahma Sugarcane App © 2024</Footer>;

  return (
    <div className="nextra-container">
      <Layout
        navbar={navbar}
        footer={footer}
        docsRepositoryBase="https://github.com/your-repo"
      >
        {children}
      </Layout>
    </div>
  );
}
