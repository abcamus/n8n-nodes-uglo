'use strict';

const { NodeOperationError } = require('n8n-workflow');

class Uglo {
  constructor() {
    this.description = {
      displayName: 'Uglo',
      name: 'uglo',
      group: ['transform'],
      version: [1],
      subtitle: '={{$parameter["operation"]}}',
      description: 'Search, read and manage files across cloud storage with Uglo',
      defaults: { name: 'Uglo' },
      inputs: ['main'],
      outputs: ['main'],
      credentials: [{ name: 'ugloApi', required: true }],
      properties: [
        {
          displayName: 'Resource',
          name: 'resource',
          type: 'options',
          noDataExpression: true,
          options: [
            { name: 'Drive', value: 'drive' },
            { name: 'File', value: 'file' },
            { name: 'Cross-Drive', value: 'namespace' },
          ],
          default: 'drive',
        },
        {
          displayName: 'Operation',
          name: 'operation',
          type: 'options',
          noDataExpression: true,
          displayOptions: { show: { resource: ['drive'] } },
          options: [
            { name: 'List Connected Drives', value: 'listConnectedDrives', action: 'List connected drives' },
            { name: 'List Drive Types', value: 'listDriveTypes', action: 'List drive types' },
          ],
          default: 'listConnectedDrives',
        },
        {
          displayName: 'Operation',
          name: 'operation',
          type: 'options',
          noDataExpression: true,
          displayOptions: { show: { resource: ['file'] } },
          options: [
            { name: 'Search Files', value: 'searchCloudFiles', action: 'Search files in a drive' },
            { name: 'List Files', value: 'listCloudFiles', action: 'List files in a folder' },
            { name: 'Read File', value: 'readCloudFile', action: 'Read a text file' },
            { name: 'Get Download URL', value: 'getCloudDownloadUrl', action: 'Get a file download URL' },
            { name: 'Get Metadata', value: 'getCloudFileMetadata', action: 'Get file metadata' },
            { name: 'Get Quota', value: 'getCloudQuota', action: 'Get storage quota' },
            { name: 'Get Account Info', value: 'getCloudAccountInfo', action: 'Get account info' },
          ],
          default: 'searchCloudFiles',
        },
        {
          displayName: 'Operation',
          name: 'operation',
          type: 'options',
          noDataExpression: true,
          displayOptions: { show: { resource: ['namespace'] } },
          options: [
            { name: 'Search All Drives', value: 'searchAllCloudFiles', action: 'Search across all connected drives' },
            { name: 'Copy File Across Drives', value: 'copyCloudFileAcrossDrives', action: 'Copy a file between cloud drives' },
          ],
          default: 'searchAllCloudFiles',
        },
        {
          displayName: 'Drive Type',
          name: 'type',
          type: 'string',
          default: 'google',
          required: true,
          displayOptions: { show: { resource: ['file'] } },
          description: 'Provider type, e.g. google, onedrive, dropbox, box, baidu, aliyun, s3, webdav',
        },
        {
          displayName: 'Drive ID',
          name: 'driveId',
          type: 'string',
          default: '',
          displayOptions: { show: { resource: ['file'] } },
          description: 'Optional connected drive instance id',
        },
        {
          displayName: 'Query',
          name: 'query',
          type: 'string',
          default: '',
          required: true,
          displayOptions: { show: { operation: ['searchCloudFiles', 'searchAllCloudFiles'] } },
        },
        {
          displayName: 'Path',
          name: 'path',
          type: 'string',
          default: '/',
          displayOptions: { show: { operation: ['listCloudFiles', 'readCloudFile', 'getCloudDownloadUrl', 'getCloudFileMetadata'] } },
          description: 'Cloud path starting with /',
        },
        {
          displayName: 'Limit',
          name: 'limit',
          type: 'number',
          typeOptions: { minValue: 1, maxValue: 200 },
          default: 20,
          displayOptions: { show: { operation: ['searchCloudFiles', 'searchAllCloudFiles', 'listCloudFiles'] } },
        },
        {
          displayName: 'Offset',
          name: 'offset',
          type: 'number',
          typeOptions: { minValue: 0 },
          default: 0,
          displayOptions: { show: { operation: ['searchCloudFiles', 'searchAllCloudFiles', 'listCloudFiles'] } },
        },
        {
          displayName: 'Max Length',
          name: 'maxLength',
          type: 'number',
          default: 50000,
          displayOptions: { show: { operation: ['readCloudFile'] } },
        },
        {
          displayName: 'Source URI',
          name: 'sourceUri',
          type: 'string',
          default: '',
          required: true,
          displayOptions: { show: { operation: ['copyCloudFileAcrossDrives'] } },
          description: 'e.g. uglo://<driveId>/path/file.txt',
        },
        {
          displayName: 'Target URI',
          name: 'targetUri',
          type: 'string',
          default: '',
          required: true,
          displayOptions: { show: { operation: ['copyCloudFileAcrossDrives'] } },
        },
        {
          displayName: 'Overwrite',
          name: 'overwrite',
          type: 'boolean',
          default: false,
          displayOptions: { show: { operation: ['copyCloudFileAcrossDrives'] } },
        },
      ],
    };
  }

  async execute() {
    const items = this.getInputData();
    const returnData = [];
    const credentials = await this.getCredentials('ugloApi');
    const baseUrl = String(credentials.baseUrl || 'https://api.uglohub.com').replace(/\/+$/, '');
    const resource = this.getNodeParameter('resource', 0);
    const operation = this.getNodeParameter('operation', 0);

    for (let i = 0; i < items.length; i++) {
      let method = 'GET';
      let path = '';
      let qs = {};
      let body;

      if (resource === 'drive' && operation === 'listConnectedDrives') {
        path = '/api/drives';
      } else if (resource === 'drive' && operation === 'listDriveTypes') {
        path = '/api/drive-types';
      } else if (resource === 'file') {
        const type = encodeURIComponent(String(this.getNodeParameter('type', i)));
        const driveId = this.getNodeParameter('driveId', i, '');
        const addDrive = () => { if (driveId) qs.driveId = driveId; };
        if (operation === 'searchCloudFiles') {
          path = `/api/fs/${type}/search`;
          qs.query = this.getNodeParameter('query', i, '');
          qs.limit = this.getNodeParameter('limit', i, 20);
          qs.offset = this.getNodeParameter('offset', i, 0);
          addDrive();
        } else if (operation === 'listCloudFiles') {
          path = `/api/fs/${type}/list`;
          qs.path = this.getNodeParameter('path', i, '/');
          qs.limit = this.getNodeParameter('limit', i, 20);
          qs.offset = this.getNodeParameter('offset', i, 0);
          addDrive();
        } else if (operation === 'readCloudFile') {
          path = `/api/fs/${type}/read`;
          qs.path = this.getNodeParameter('path', i, '/');
          qs.maxLength = this.getNodeParameter('maxLength', i, 50000);
          addDrive();
        } else if (operation === 'getCloudDownloadUrl') {
          path = `/api/fs/${type}/download`;
          qs.path = this.getNodeParameter('path', i, '/');
          addDrive();
        } else if (operation === 'getCloudFileMetadata') {
          path = `/api/fs/${type}/metadata`;
          qs.path = this.getNodeParameter('path', i, '/');
          addDrive();
        } else if (operation === 'getCloudQuota') {
          path = `/api/fs/${type}/quota`;
          addDrive();
        } else if (operation === 'getCloudAccountInfo') {
          path = `/api/fs/${type}/account`;
          addDrive();
        } else {
          throw new NodeOperationError(this.getNode(), `Unknown file operation: ${operation}`, { itemIndex: i });
        }
      } else if (resource === 'namespace') {
        if (operation === 'searchAllCloudFiles') {
          path = '/api/namespace/search';
          qs.query = this.getNodeParameter('query', i, '');
          qs.limit = this.getNodeParameter('limit', i, 20);
          qs.offset = this.getNodeParameter('offset', i, 0);
        } else if (operation === 'copyCloudFileAcrossDrives') {
          method = 'POST';
          path = '/api/namespace/copy';
          body = {
            sourceUri: this.getNodeParameter('sourceUri', i, ''),
            targetUri: this.getNodeParameter('targetUri', i, ''),
            overwrite: Boolean(this.getNodeParameter('overwrite', i, false)),
          };
        } else {
          throw new NodeOperationError(this.getNode(), `Unknown namespace operation: ${operation}`, { itemIndex: i });
        }
      } else {
        throw new NodeOperationError(this.getNode(), `Unknown operation: ${resource}/${operation}`, { itemIndex: i });
      }

      const response = await this.helpers.httpRequestWithAuthentication.call(this, 'ugloApi', {
        method,
        url: `${baseUrl}${path}`,
        qs,
        body,
        json: true,
      });
      returnData.push({ json: response });
    }

    return [returnData];
  }
}

module.exports = { Uglo };
