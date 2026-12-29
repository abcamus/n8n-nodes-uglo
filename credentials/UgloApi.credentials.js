'use strict';

class UgloApi {
  constructor() {
    this.name = 'ugloApi';
    this.displayName = 'Uglo API';
    this.documentationUrl = 'https://uglohub.com/docs/quickstart';
    this.properties = [
      {
        displayName: 'API Key',
        name: 'apiKey',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        required: true,
        description: 'Uglo API key (sk-...) or scoped agent token (ag-...)',
      },
      {
        displayName: 'Base URL',
        name: 'baseUrl',
        type: 'string',
        default: 'https://api.uglohub.com',
        required: true,
      },
    ];
    this.authenticate = {
      type: 'generic',
      properties: {
        headers: {
          Authorization: '=Bearer {{$credentials.apiKey}}',
        },
      },
    };
    this.test = {
      request: {
        baseURL: '={{$credentials.baseUrl}}',
        url: '/api/drives',
        method: 'GET',
      },
    };
  }
}

module.exports = { UgloApi };
