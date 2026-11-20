export function initials(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return '';
	const first = words[0][0];
	const last = words.length > 1 ? words[words.length - 1][0] : '';
	return (first + last).toUpperCase();
}

export interface Fact {
	term: string;
	value: string;
}

export function aboutFacts(location: string, education: readonly { school: string; credential: string; year?: number }[]): Fact[] {
	const studied = education[0];
	return [
		{ term: 'Based in', value: location },
		{ term: 'Studied', value: studied ? `${studied.credential}, ${studied.school}` : '' },
	].filter((fact) => fact.value.trim() !== '');
}
