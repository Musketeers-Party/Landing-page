async function updateApkLinks() {
  const api = 'https://api.github.com/repos/Musketeers-Party/Nep/releases';

  function findApk(release) {
    if (release.draft || release.prerelease) return;
    const apks = release.assets.filter(asset =>
      asset.state === 'uploaded' && /\.apk$/i.test(asset.name)
    );
    const version = release.tag_name.replace(/^v/i, '');
    const apk = apks.find(asset => asset.name === `Nep-${version}.apk`) ?? apks[0];
    if (apk) return { apk, version };
  }

  const response = await fetch(`${api}/latest`);
  if (!response.ok) return;
  let download = findApk(await response.json());

  // GitHub can publish the tag before the Android build finishes uploading.
  if (!download) {
    const releases = await fetch(api);
    if (!releases.ok) return;
    for (const release of await releases.json()) {
      download = findApk(release);
      if (download) break;
    }
  }
  if (!download) return;

  const { apk, version } = download;
  document.querySelectorAll('[data-apk]').forEach(link => {
    link.href = apk.browser_download_url;
  });
  document.querySelectorAll('[data-version]').forEach(label => {
    label.textContent = `v${version}`;
  });
  document.querySelectorAll('[data-apk-name]').forEach(label => {
    label.textContent = apk.name;
  });
}

updateApkLinks().catch(() => {
  // Keep the HTML links to GitHub Releases when the API is unavailable.
});
