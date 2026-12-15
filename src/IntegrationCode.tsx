/* Shows this page's integration code, read in at build time. */
import cardModal from './CardModal.tsx?raw';
import hook from './useRazorpayElements.ts?raw';

const FILES = [
  { name: 'useRazorpayElements.ts', source: hook },
  { name: 'CardModal.tsx', source: cardModal },
];

export function IntegrationCode() {
  return (
    <details className="code-panel">
      <summary>Integration code</summary>
      {FILES.map((file) => (
        <section key={file.name}>
          <h3>{file.name}</h3>
          <pre>{file.source}</pre>
        </section>
      ))}
    </details>
  );
}
