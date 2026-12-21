import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { presentedVehicleCatalogue } from '../data/vehicle-presentation.ts';
import { projectCatalogue } from '../lib/vehicles/publication.ts';

const verified = [
  {
    "slug": "kia-forte-lxs-2019",
    "total": 12,
    "cents": 549500
  },
  {
    "slug": "toyota-camry-hybrid-se-2019",
    "total": 10,
    "cents": 949500
  },
  {
    "slug": "toyota-prius-iv-2010",
    "total": 10,
    "cents": 420000
  },
  {
    "slug": "nissan-rogue-s-2018",
    "total": 12,
    "cents": 530000
  }
];

test('December 19: public gallery files are unique, JPEG, and start with the reviewed cover', () => {
  const hashes = new Set<string>();
  for (const { slug, total } of verified) {
    const gallery = presentedVehicleCatalogue.find((car) => car.slug === slug)?.photos;
    assert.ok(gallery);
    assert.equal(gallery.length, total);
    assert.match(gallery[0].caption, /delantera en ángulo/);
    for (const photo of gallery) {
      assert.match(photo.src, new RegExp('^/vehicles/' + slug + '/presentacion-20261219-[0-9]{2}\\.jpg$'));
      const bytes = readFileSync(new URL('../public' + photo.src, import.meta.url));
      assert.equal(bytes[0], 0xff);
      assert.equal(bytes[1], 0xd8);
      const hash = createHash('sha256').update(bytes).digest('hex');
      assert.ok(!hashes.has(hash), photo.src);
      hashes.add(hash);
    }
  }
});

test('December 19: new gallery links require exact inventory matches and leave sold cars sold', () => {
  for (const { slug, cents } of verified) {
    const source = presentedVehicleCatalogue.find((car) => car.slug === slug);
    assert.ok(source);
    const manifest = [{ slug, inventorySlug: slug, enabled: true, photoSources: source.photos.map((p) => p.src) }];
    const row = { id: 'fixture', catalogue_slug: slug, status: 'listed', asking_cents: cents };
    assert.equal(projectCatalogue([source], manifest, []).at(0)?.availability, 'unverified');
    assert.equal(projectCatalogue([source], manifest, [{ ...row, catalogue_slug: slug + '-other' }]).at(0)?.price, null);
    assert.equal(projectCatalogue([source], manifest, [row]).at(0)?.availability, 'available');
    assert.equal(projectCatalogue([source], manifest, [row]).at(0)?.price, cents);
    assert.equal(projectCatalogue([source], manifest, [{ ...row, status: 'sold' }]).at(0)?.price, null);
    assert.equal(projectCatalogue([source], manifest, [{ ...row, status: 'sold' }]).at(0)?.availability, 'sold');
  }
});
