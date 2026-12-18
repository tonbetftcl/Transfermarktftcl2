import { Html, Head, Main, NextScript, DocumentInitialProps, DocumentContext, Document as NextDocument } from 'next/document'

export default class MyDocument extends NextDocument {
  static async getInitialProps(ctx: DocumentContext): Promise<DocumentInitialProps> {
    const initialProps = await NextDocument.getInitialProps(ctx)
    return { ...initialProps }
  }

  render() {
    return (
      <Html lang="ru">
        <Head>
          <meta charSet="utf-8" />
          <meta name="theme-color" content="#0f0517" />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        </Head>
        <body className="min-h-screen bg-dark-900 text-white antialiased">
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}