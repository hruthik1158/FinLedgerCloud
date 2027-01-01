import { defineBackend } from '@aws-amplify/backend';
import { auth, providers } from './auth/resource';
import { data } from './data/resource';

const backend = defineBackend({ auth, data });
backend.addOutput({ custom: { socialProviders: providers } });
