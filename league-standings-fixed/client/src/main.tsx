import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Handle PWA install prompt
let deferredPrompt: any;
window.addEventListener('beforeinstallprompt', (e: any) => {
  e.preventDefault();
  deferredPrompt = e;
  (window as any).deferredPrompt = deferredPrompt;
});

window.addEventListener('appinstalled', () => {
  console.log('PWA installed');
  (window as any).deferredPrompt = null;
});

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((err) => {
      console.log('Service Worker registration failed:', err);
    });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
