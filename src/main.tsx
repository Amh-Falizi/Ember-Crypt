import {createRoot} from 'react-dom/client';
import '@fontsource/press-start-2p/latin.css';
import App from './App.tsx';
import './index.css';
import {watchScreenSize} from './screenSize.ts';

watchScreenSize();
createRoot(document.getElementById('root')!).render(<App />);
