export const calculateDiff = (localManifest, remoteManifest) => {
    const toUpload = [];
    const toDownload = [];
    const localFiles = Object.keys(localManifest);
    const remoteFiles = Object.keys(remoteManifest);
    localFiles.forEach(file => {
        const localHash = localManifest[file];
        const remoteHash = remoteManifest[file];

        if (!remoteHash || localHash !== remoteHash) {
            toUpload.push(file);
        }
    });

    remoteFiles.forEach(file => {
        if (!localManifest[file]) {
            toDownload.push(file);
        }
    });
    return { toUpload, toDownload };
};