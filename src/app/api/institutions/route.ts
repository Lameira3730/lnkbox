import { NextRequest, NextResponse } from "next/server";

interface University {
  name: string;
  country: string;
}

const UNIVERSITIES_URL =
  "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json";

const EXTRA_UNIVERSITIES: University[] = [
  { name: "Instituto Superior Técnico", country: "Portugal" },
  { name: "IST", country: "Portugal" },
  { name: "Instituto Superior de Engenharia de Lisboa", country: "Portugal" },
  { name: "ISEL", country: "Portugal" },
  { name: "Universidade Europeia", country: "Portugal" },
  { name: "Academia Militar", country: "Portugal" },
  { name: "Instituto Politécnico de Viseu", country: "Portugal" },
  {
    name: "Instituto Superior de Ciências da Saúde Egas Moniz",
    country: "Portugal",
  },
];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function matchRank(name: string, query: string): number {
  if (name.startsWith(query)) return 0;
  if (name.split(/[\s-]+/).some((word) => word.startsWith(query))) return 1;
  return 2;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const normalizedQuery = normalize(query).slice(0, 100);

  if (normalizedQuery.length < 2) {
    return NextResponse.json({ institutions: [] });
  }

  try {
    const response = await fetch(UNIVERSITIES_URL, {
      next: { revalidate: 86_400 },
    });
    if (!response.ok) throw new Error("University dataset request failed");

    const universities = (await response.json()) as University[];
    const institutions = [...universities, ...EXTRA_UNIVERSITIES]
      .map((university) => ({
        university,
        normalizedName: normalize(university.name),
      }))
      .filter(({ normalizedName }) => normalizedName.includes(normalizedQuery))
      .sort((a, b) => {
        const rankDifference =
          matchRank(a.normalizedName, normalizedQuery) -
          matchRank(b.normalizedName, normalizedQuery);
        return (
          rankDifference || a.normalizedName.localeCompare(b.normalizedName)
        );
      })
      .slice(0, 12)
      .map(({ university }) => university);

    return NextResponse.json({ institutions });
  } catch {
    return NextResponse.json(
      { error: "Could not load institutions." },
      { status: 502 }
    );
  }
}
