import { a, defineData, type ClientSchema } from '@aws-amplify/backend';
const schema = a.schema({
  Entry: a.model({
    label:a.string().required(), kind:a.enum(['Asset','Investment','Debt']), paise:a.string().required(),
    owner:a.string().authorization(allow=>[allow.owner().to(['read','create','delete'])])
  }).authorization(allow=>[allow.owner()])
});
export type Schema = ClientSchema<typeof schema>;
export const data=defineData({schema,authorizationModes:{defaultAuthorizationMode:'userPool'}});
