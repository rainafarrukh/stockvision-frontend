// Sign-in, sign-up and account changes go through Amazon Cognito (set up in amplify/auth).
import { Amplify } from 'aws-amplify';
import 'aws-amplify/auth/enable-oauth-listener';
import {
  signIn,
  signUp,
  confirmSignUp,
  autoSignIn,
  signOut,
  signInWithRedirect,
  getCurrentUser,
  fetchUserAttributes,
  fetchAuthSession,
  resetPassword,
  confirmResetPassword,
  updatePassword,
  updateUserAttributes,
  deleteUser,
} from 'aws-amplify/auth';
import outputs from './amplify_outputs.json';

Amplify.configure(outputs);

// The signed-in user in the same shape the pages already use
export async function currentUser() {
  const { userId } = await getCurrentUser();
  const a = await fetchUserAttributes();
  return {
    id: userId,
    name: a.name || a.email.split('@')[0],
    email: a.email,
    avatar: a.picture,
    auth_provider: a.identities ? 'google' : 'email',
  };
}

// Sent with API requests so the backend knows who is calling
export async function idToken() {
  try {
    return (await fetchAuthSession()).tokens?.idToken?.toString();
  } catch {
    return undefined;
  }
}

export async function login(email, password) {
  // An old session can be left in the browser (for example after an app update): clear it and try again
  const { nextStep } = await signIn({ username: email, password }).catch(async (err) => {
    if (err.name !== 'UserAlreadyAuthenticatedException') throw err;
    await signOut();
    return signIn({ username: email, password });
  });
  if (nextStep.signInStep === 'CONFIRM_SIGN_UP')
    throw new Error('Your email is not confirmed yet. Please use the code we emailed you when you signed up.');
  return currentUser();
}

// Step 1: Cognito emails a 6-digit code
export async function register(name, email, password) {
  await signUp({ username: email, password, options: { userAttributes: { email, name }, autoSignIn: true } });
}

// Step 2: the user types the code, then they're signed in
export async function confirmRegister(email, code) {
  await confirmSignUp({ username: email, confirmationCode: code });
  await autoSignIn();
  return currentUser();
}

export const googleSignIn = () => signInWithRedirect({ provider: 'Google' });
export const logout = () => signOut();
export const sendResetCode = (email) => resetPassword({ username: email });
export const setNewPassword = (email, code, password) =>
  confirmResetPassword({ username: email, confirmationCode: code, newPassword: password });
export const changePassword = (oldPassword, newPassword) => updatePassword({ oldPassword, newPassword });
export async function changeName(name) {
  await updateUserAttributes({ userAttributes: { name } });
  return currentUser();
}
export const deleteAccount = () => deleteUser();
