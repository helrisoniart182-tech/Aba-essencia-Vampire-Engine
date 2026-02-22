
export interface ArtistCategory {
    name: string;
    artists: string[];
}

export const fusionArtists: ArtistCategory[] = [
    {
        name: "Linhagem Vampiro (VTM)",
        artists: ["Tim Bradstreet", "Michael Gaydos", "Tomasz Arfert", "Guy Davis", "Vince Locke"]
    },
    {
        name: "Mestres do Macabro",
        artists: ["Todd McFarlane", "H.R. Giger", "Zdzisław Beksiński", "Junji Ito", "Clive Barker", "Francis Bacon", "Wayne Barlowe", "Hieronymus Bosch"]
    },
    {
        name: "Fantasia Sombria & Comics",
        artists: ["Kentaro Miura", "Frank Frazetta", "Simon Bisley", "Mike Mignola", "Yoshitaka Amano", "Sergio Toppi", "Dave McKean", "Ashley Wood"]
    },
    {
        name: "Erótico & Surreal",
        artists: ["Takato Yamamoto", "Suehiro Maruo", "Hajime Sorayama", "Toshio Saeki", "Trevor Brown", "Mark Ryden"]
    }
];
