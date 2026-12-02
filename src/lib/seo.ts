const DESCRIPTION_MAX = 160;

export function buildTitle(about: { name: string; headline: string }, page?: string): string {
	return page === undefined ? `${about.name} | ${about.headline}` : `${page} | ${about.name}`;
}

export function buildDescription(text: string): string {
	if (text.length <= DESCRIPTION_MAX) return text;
	const cut = text.slice(0, DESCRIPTION_MAX + 1);
	const boundary = cut.lastIndexOf(' ');
	return (boundary > 0 ? cut.slice(0, boundary) : text.slice(0, DESCRIPTION_MAX)).trimEnd();
}

// Escaping < keeps a "</script>" inside a value from closing the script block early.
export function serializeJsonLd(value: unknown): string {
	return JSON.stringify(value).replaceAll('<', '\\u003c');
}

export interface Person {
	'@context': 'https://schema.org';
	'@type': 'Person';
	name: string;
	jobTitle: string;
	url: string;
	sameAs: string[];
}

export function buildPerson(
	about: { name: string; headline: string; social: readonly { label: string; url: string }[] },
	url: string,
): Person {
	return {
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: about.name,
		jobTitle: about.headline,
		url,
		sameAs: about.social.map((link) => link.url).filter((link) => new URL(link).protocol === 'https:'),
	};
}
