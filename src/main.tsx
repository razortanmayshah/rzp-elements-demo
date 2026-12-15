import { createRoot } from 'react-dom/client';
import { App } from './App';
import './merchant.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(<App />);
}
