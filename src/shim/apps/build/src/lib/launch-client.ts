/** Build's sign-in client, already signed in as the sample builder. */
export const launch = { githubSigninUrl: "#", fetchGitHubSession: async () => ({ signedIn: true, githubLogin: "sample", githubAvatarUrl: "data:,", installationId: 1 }) };
export const signOutGitHub = async () => undefined;
