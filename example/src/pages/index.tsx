import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import styles from './index.module.css';

export default function Home() {
  return (
    <Layout description="A demo of docusaurus-plugin-aiconnect: AI Connect's docs, answered by your own AI account.">
      <main className={styles.hero}>
        <h1>AI Connect docs, with Ask AI</h1>
        <p>
          Open the chat in the corner and ask anything about AI Connect. Your own ChatGPT, Claude or Gemini account
          answers, through AI Wallet: it searches these docs in your browser and links the sections it used. This site
          pays nothing per answer and holds no API key.
        </p>
        <p className={styles.small}>
          One line in <code>docusaurus.config.ts</code> adds this chat to any Docusaurus site.
        </p>
        <div className={styles.buttons}>
          <Link className="button button--primary button--lg" to="/docs/intro">
            Read the docs
          </Link>
          <Link
            className="button button--secondary button--lg"
            href="https://github.com/armansargsyan/docusaurus-plugin-aiconnect"
          >
            Add it to your site
          </Link>
        </div>
      </main>
    </Layout>
  );
}
