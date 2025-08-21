// Simple pluggable storage provider abstraction.
// Current implementation: Google Drive client-side upload via OAuth (drive.file scope).
// This avoids Firebase Storage and stores only file URLs in Firestore.

const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const DRIVE_DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';
const DRIVE_UPLOAD_ENDPOINT = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink,mimeType';

export interface UploadedFile {
  id: string;
  name: string;
  viewUrl: string;      // webViewLink (for embedding)
  downloadUrl?: string; // webContentLink (direct download)
  mimeType?: string;
}

export interface StorageProvider {
  init(): Promise<void>;
  ensureSignedIn(): Promise<void>;
  uploadFile(file: File): Promise<UploadedFile>;
}

function loadGapiScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    // already loaded
    if ((window as any).gapi) return resolve();
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load gapi'));
    document.body.appendChild(script);
  });
}

class GoogleDriveStorage implements StorageProvider {
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    if (!GOOGLE_API_KEY || !GOOGLE_CLIENT_ID) {
      throw new Error('Missing Google API credentials. Set VITE_GOOGLE_API_KEY and VITE_GOOGLE_CLIENT_ID in .env');
    }
    await loadGapiScript();
    const gapi = (window as any).gapi;
    await new Promise<void>((resolve, reject) => {
      gapi.load('client:auth2', async () => {
        try {
          await gapi.client.init({
            apiKey: GOOGLE_API_KEY,
            clientId: GOOGLE_CLIENT_ID,
            discoveryDocs: [DRIVE_DISCOVERY_DOC],
            scope: 'https://www.googleapis.com/auth/drive.file',
          });
          this.initialized = true;
          resolve();
        } catch (e) {
          reject(e);
        }
      });
    });
  }

  async ensureSignedIn(): Promise<void> {
    const gapi = (window as any).gapi;
    const auth = gapi.auth2.getAuthInstance();
    const isSignedIn = auth.isSignedIn.get();
    if (!isSignedIn) {
      await auth.signIn();
    }
  }

  async uploadFile(file: File): Promise<UploadedFile> {
    const gapi = (window as any).gapi;
    const token = gapi.client.getToken();
    if (!token?.access_token) {
      throw new Error('Not authenticated with Google');
    }

    // Build multipart/related body
    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelim = `\r\n--${boundary}--`;

    const metadata = {
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
    };

    const fileData = await file.arrayBuffer();
    const base64Data = btoa(String.fromCharCode(...new Uint8Array(fileData)));

    const multipartRequestBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      `Content-Type: ${metadata.mimeType}\r\n` +
      'Content-Transfer-Encoding: base64\r\n\r\n' +
      base64Data +
      closeDelim;

    const res = await fetch(DRIVE_UPLOAD_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.access_token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartRequestBody,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Drive upload failed: ${res.status} ${text}`);
    }
    const json = await res.json();

    // Set sharing to anyone with the link (reader)
    await fetch(`https://www.googleapis.com/drive/v3/files/${json.id}/permissions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role: 'reader', type: 'anyone' }),
    });

    return {
      id: json.id,
      name: json.name,
      viewUrl: json.webViewLink,
      downloadUrl: json.webContentLink,
      mimeType: json.mimeType,
    } as UploadedFile;
  }
}

export const driveStorage = new GoogleDriveStorage();


