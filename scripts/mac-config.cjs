function macConfig(env = process.env) {
    const signed = Boolean(env.CSC_LINK || env.CSC_NAME);
    const notarization = (env.APPLE_ID && env.APPLE_APP_SPECIFIC_PASSWORD && env.APPLE_TEAM_ID)
        || (env.APPLE_API_KEY && env.APPLE_API_KEY_ID && env.APPLE_API_ISSUER)
        || env.APPLE_KEYCHAIN_PROFILE;
    if (signed && !notarization) throw new Error('Developer ID builds require Apple notarization credentials.');
    const base = require('../package.json').build;
    return {
        ...base,
        mac: {
            ...base.mac,
            artifactName: 'Lingo-${version}-mac-${arch}.${ext}',
            identity: signed ? (env.CSC_NAME || undefined) : '-',
            hardenedRuntime: true,
            entitlements: signed ? 'build/entitlements.mac.plist' : 'build/entitlements.mac.adhoc.plist',
            entitlementsInherit: signed ? 'build/entitlements.mac.plist' : 'build/entitlements.mac.adhoc.plist',
            notarize: signed,
            forceCodeSigning: signed,
        },
    };
}

module.exports = macConfig();
