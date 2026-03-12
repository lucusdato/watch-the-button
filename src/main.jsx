import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import WatchTheButton from './WatchTheButton.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WatchTheButton />
  </StrictMode>
);
