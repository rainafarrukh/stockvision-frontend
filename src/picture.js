// Profile picture in S3, one file per user in their own folder
import { getUrl } from 'aws-amplify/storage';

export const picturePath = ({ identityId }) => `profile-pictures/${identityId}/avatar`;
export const pictureUrl = () =>
  getUrl({ path: picturePath, options: { validateObjectExistence: true } }).then((r) => r.url.toString());
