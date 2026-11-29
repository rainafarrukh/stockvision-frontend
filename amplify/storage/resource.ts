import { defineStorage } from '@aws-amplify/backend';

// S3 bucket for profile pictures. Each signed-in user can only read and write their own folder.
export const storage = defineStorage({
  name: 'stockvisionPictures',
  access: (allow) => ({
    'profile-pictures/{entity_id}/*': [allow.entity('identity').to(['read', 'write', 'delete'])],
  }),
});
