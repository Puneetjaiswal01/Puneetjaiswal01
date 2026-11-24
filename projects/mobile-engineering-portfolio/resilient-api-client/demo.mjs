import {ApiClient} from './client.ts';
let calls = 0;
const client = new ApiClient(async () => ++calls < 3 ? new Response('busy',{status:503}) : Response.json({message:'Recovered'}));
console.log(await (await client.request('https://example.invalid/demo')).json());
