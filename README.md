# n8n-nodes-uglo

n8n community node for [Uglo](https://uglohub.com) — one API gateway for 20 cloud storage services (OneDrive, Google Drive, SharePoint, Dropbox, Box, Google Cloud Storage, Azure Blob, Baidu Netdisk, Aliyun Drive, Quark, S3-compatible storage, WebDAV and more).

## Operations

- **Drive**: list connected drives, list available drive types
- **File**: search files, list files, read text files, get download URL, get metadata, quota, account info
- **Cross-Drive**: search across all connected drives, copy a file between drives

## Install

Once published to npm:

1. Open n8n → **Settings → Community Nodes → Install**
2. Enter `n8n-nodes-uglo`
3. Create a **Uglo API** credential with your API key (`sk-...`) or governed agent token (`ag-...`)

For local development:

```bash
git clone https://github.com/abcamus/n8n-nodes-uglo.git
cd n8n-nodes-uglo
npm install
npm run check
# Link into your local n8n custom nodes directory
```

## Credentials

Create an API key in the Uglo Dashboard at https://uglohub.com/dashboard or a scoped agent token with least-privilege policies. The credential sends `Authorization: Bearer <key>` to `https://api.uglohub.com`.

## Links

- Website: https://uglohub.com
- Docs: https://uglohub.com/docs/quickstart
- OpenAPI spec: https://uglohub.com/openapi.json
- Client/source: https://github.com/abcamus/uglo-client
- Issues: https://github.com/abcamus/n8n-nodes-uglo/issues

## License

MIT
