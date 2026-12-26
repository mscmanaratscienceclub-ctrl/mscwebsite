const root = 'https://msc-public.t3.tigrisfiles.io/stemfest';
const first = `${root}/drive-download-20261203T073015Z-1-001`;
const second = `${root}/drive-download-20261203T073141Z-1-001`;

export const stemFestAlbums = [
  {
    id: 'project-displays',
    tone: 'red',
    files: [
      `${first}/Pic of project displays/Copy of PIARU- (53).JPG`,
      `${first}/Pic of project displays/Copy of PIARU- (57).JPG`,
      `${first}/Pic of project displays/Copy of PIARU- (74).JPG`,
      `${first}/Pic of project displays/Copy of PIARU- (86).JPG`,
      `${first}/Pic of project displays/Copy of PIARU- (91).JPG`,
      `${first}/Pic of project displays/Copy of PIARU- (99).JPG`,
      `${first}/Pic of project displays/Copy of PIARU- (127).JPG`,
      `${first}/Pic of project displays/Copy of PIARU- (152).JPG`,
      `${first}/Pic of project displays/Copy of IMG_9346.JPG`,
      `${second}/Project Display/IMG_9366.JPG`,
      `${second}/Project Display/IMG_9872.JPG`,
    ],
  },
  {
    id: 'esports',
    tone: 'blue',
    files: [
      `${first}/Pic of esports/Copy of 3H5A3683.JPG`,
      `${first}/Pic of esports/Copy of 3H5A3688.JPG`,
      `${first}/Pic of esports/Copy of 3H5A3691.JPG`,
      `${second}/Esports/IMG_9903.JPG`,
    ],
  },
  {
    id: 'committee',
    tone: 'yellow',
    files: [
      `${first}/Pic of the committee together on stage/Copy of IMG_0805.JPG`,
      `${first}/Pic of the committee together on stage/Copy of IMG_0806.JPG`,
      `${first}/Pic of the committee together on stage/Copy of IMG_0807.JPG`,
      `${first}/Pic of the committee together on stage/Copy of IMG_0808.JPG`,
      `${first}/Pic of the committee together on stage/Copy of IMG_0809.JPG`,
      `${first}/Pic of the committee together on stage/Copy of IMG_0810.JPG`,
      `${first}/Pic of the committee together on stage/Copy of IMG_0811.JPG`,
      `${first}/Pic of the committee together on stage/Copy of IMG_0812.JPG`,
      `${second}/Committee/IMG_0797.JPG`,
    ],
  },
  {
    id: 'field',
    tone: 'ink',
    files: [
      `${first}/Random field shots/Copy of 3H5A3586.JPG`,
      `${first}/Random field shots/Copy of 3H5A3596.JPG`,
      `${first}/Random field shots/Copy of 3H5A3600.JPG`,
      `${first}/Random field shots/Copy of 3H5A3680.JPG`,
      `${second}/Field shots/IMG_0017.JPG`,
      `${second}/Field shots/IMG_9446.JPG`,
    ],
  },
] as const;

type StemFestAlbum = (typeof stemFestAlbums)[number];

export type StemFestAlbumId = StemFestAlbum['id'];

export type StemFestPhoto = {
  id: string;
  src: string;
  album: StemFestAlbumId;
};

/**
 * Every photograph in the archive, flattened into one ordered list so the
 * gallery can filter it without walking the album folders again.
 */
export const stemFestPhotos: StemFestPhoto[] = stemFestAlbums.flatMap((album) =>
  album.files.map((file, index) => ({
    id: `${album.id}-${index + 1}`,
    src: encodeURI(file),
    album: album.id,
  })),
);

const PREVIEW_IDS = [
  'project-displays-10',
  'field-5',
  'project-displays-3',
  'esports-4',
  'project-displays-11',
  'field-6',
  'project-displays-6',
  'committee-9',
] as const;

export const stemFestPreview: StemFestPhoto[] = PREVIEW_IDS.flatMap((id) => {
  const photo = stemFestPhotos.find((entry) => entry.id === id);
  return photo ? [photo] : [];
});
