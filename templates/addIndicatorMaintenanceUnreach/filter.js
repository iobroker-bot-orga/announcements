//
// Select all adapters which
// - have at least one .js, .ts, or .json file containing the role 'indicator.reachable' AND
// - do NOT have any .js, .ts, or .json file containing the role 'indicator.maintenance.unreach'
//

'use strict';

const axios = require('axios');

async function downloadFile(githubUrl, path) {
    console.log(`[INFO] download ${githubUrl}${path || ''}`);

    const options = {};
    try {
        const response = await axios(githubUrl + (path || ''), options);
        return (response.data);
    } catch (e) {
        console.log(`[ERROR] cannot download ${githubUrl}${path || ''} ${e}`);
        throw e;
    }
}

async function getRepoTree(githubApiUrl, branch) {
    const response = await axios.get(`${githubApiUrl}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
    return response.data.tree || [];
}

async function searchRoleInFile(rawUrl) {
    let content;
    try {
        const response = await axios.get(rawUrl);
        content = response.data;
    } catch (e) {
        if (e.response && e.response.status === 404) {
            return { hasReachable: false, hasUnreach: false };
        }
        throw e;
    }

    if (typeof content !== 'string') {
        content = JSON.stringify(content);
    }

    return {
        hasReachable: /indicator\.reachable/.test(content),
        hasUnreach: /indicator\.maintenance\.unreach/.test(content),
    };
}

async function init(context) {
    context.report = [];

    const response = await axios.get('https://www.iobroker.net/data/statistics.json');
    const statistics = response.data;
    const adapters = statistics.adapters;

    let adapterArray = [];
    for (const [adapter, count] of Object.entries(adapters)) {
        const entry = `${count.toString().padStart(10, '0')}:${adapter}`;
        adapterArray.push(entry);
    }
    adapterArray = adapterArray.sort().reverse();

    const adapterInfo = {};
    let rank = 1;
    for (const entry of adapterArray) {
        const user = entry.split(':')[0];
        const adapter = entry.split(':')[1];
        adapterInfo[adapter] = {};
        adapterInfo[adapter].user = +user;
        adapterInfo[adapter].rank = rank;
        rank = rank + 1;
    }
    context.adapterInfo = adapterInfo;
}

async function test(context) {
    const repoUrl = `https://github.com/${context.owner}/ioBroker.${context.adapter}`;
    const githubApiUrl = repoUrl.replace('https://github.com/', 'https://api.github.com/repos/');
    const response = await axios.get(githubApiUrl, { cache: false });
    const githubApiData = response.data;
    const branch = githubApiData.default_branch;
    const rawBaseUrl = `${repoUrl.replace('https://github.com', 'https://raw.githubusercontent.com')}/${branch}`;

    let tree;
    try {
        tree = await getRepoTree(githubApiUrl, branch);
    } catch (e) {
        console.log(`[WARNING] could not retrieve repository tree - skipping: ${e}`);
        return false;
    }

    const relevantFiles = tree.filter(
        entry => entry.type === 'blob' && /\.(js|ts|json)$/i.test(entry.path),
    );

    if (!relevantFiles.length) {
        console.log('[INFO] no .js, .ts, or .json files found in repository - skipping');
        return false;
    }

    let foundReachable = false;
    let foundUnreach = false;

    for (const file of relevantFiles) {
        const fileUrl = `${rawBaseUrl}/${file.path}`;
        let result;
        try {
            result = await searchRoleInFile(fileUrl);
        } catch (e) {
            console.log(`[WARNING] could not read ${file.path} - skipping file`);
            continue;
        }

        if (result.hasReachable) {
            console.log(`[INFO] found 'indicator.reachable' in ${file.path}`);
            foundReachable = true;
        }
        if (result.hasUnreach) {
            console.log(`[INFO] found 'indicator.maintenance.unreach' in ${file.path}`);
            foundUnreach = true;
        }

        if (foundUnreach) {
            break;
        }
    }

    if (!foundReachable) {
        console.log('[INFO] no file contains role \'indicator.reachable\' - skipping');
        return false;
    }

    if (foundUnreach) {
        console.log('[INFO] role \'indicator.maintenance.unreach\' already exists - skipping');
        return false;
    }

    console.log('[INFO] \'indicator.reachable\' found but \'indicator.maintenance.unreach\' missing - creating issue');
    const reportStart = `- [ ] ${context.owner}/ioBroker.${context.adapter}  - ${context.adapterInfo[context.adapter]?.user} user / rank ${context.adapterInfo[context.adapter]?.rank}`;
    context.report.push(`${reportStart}`);
    return true;
}

async function finalize(context) {
    console.log(context.report.sort().join('\n'));
    console.log(`\ncreated by template ${context.template}`);
}

exports.init = init;
exports.test = test;
exports.finalize = finalize;
