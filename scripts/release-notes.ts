/**
 * Prints the notes of a release: a line for every feature, fix, performance improvement and
 * breaking change committed since the tag before it. Takes the tag, such as `v0.3.2`.
 */
import { execFileSync } from 'node:child_process';

const repository = 'https://github.com/North-Foundry/web-ui';
const conventional = /^(?<type>[a-z]+)(?:\([^)]*\))?(?<breaking>!)?: (?<description>.+)$/;
const listedTypes = ['feat', 'fix', 'perf'];

/**
 * Runs git and returns what it prints.
 */
function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

/**
 * The line for a commit, or nothing when users of the package have no reason to read about it.
 */
function noteFor(subject: string): string[] {
  const { type, breaking, description } = conventional.exec(subject)?.groups ?? {};

  if (!description || (!breaking && !listedTypes.includes(type ?? ''))) {
    return [];
  }

  const sentence = `${description.charAt(0).toUpperCase()}${description.slice(1)}.`;

  return [breaking ? `- **Breaking:** ${sentence}` : `- ${sentence}`];
}

const tag = process.argv[2];

if (!tag) {
  throw new Error('Give the tag of the release, such as v0.3.2.');
}

const previous = git('describe', '--tags', '--abbrev=0', '--match', 'v*', `${tag}^`);
const subjects = git('log', '--reverse', '--no-merges', '--format=%s', `${previous}..${tag}`);
const notes = subjects.split('\n').flatMap(noteFor);

console.log(
  [
    ...(notes.length > 0 ? notes : ['- Internal changes only.']),
    '',
    `**Full changelog**: ${repository}/compare/${previous}...${tag}`,
  ].join('\n'),
);
