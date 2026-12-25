import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import request from 'supertest'
import sharp from 'sharp'
import { del, jpegWithExif, login, makeApp, ORIGIN, patch, post, realPng, validProgram } from './helpers.js'

describe('photo processing', () => {
  let ctx
  let cookie
  before(async () => {
    ctx = await makeApp()
    cookie = await login(ctx.app)
  })
  after(async () => {
    fs.rmSync(ctx.config.uploadDir, { recursive: true, force: true })
    await ctx.close()
  })

  const send = (buffer, filename = 'photo.jpg', contentType = 'image/jpeg') =>
    request(ctx.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', cookie).attach('file', buffer, { filename, contentType })
  const onDisk = (p) => path.join(ctx.config.uploadDir, path.basename(p))

  it('turns a large phone-size JPEG into a small upright WebP without metadata', async () => {
    const original = await jpegWithExif(3000, 2000) // rotation flag 6, GPS and copyright in EXIF
    const before = await sharp(original).metadata()
    assert.ok(before.exif, 'the test photo should carry EXIF')

    const res = await send(original)
    assert.equal(res.status, 201)
    assert.match(res.body.path, /^\/uploads\/[0-9a-f-]{36}\.webp$/)

    const saved = fs.readFileSync(onDisk(res.body.path))
    const meta = await sharp(saved).metadata()
    assert.equal(meta.format, 'webp')
    assert.equal(meta.width, 1600, 'rotated upright by EXIF (2000x3000), then shrunk to 1600 wide')
    assert.equal(meta.height, 2400)
    assert.ok(fs.statSync(onDisk(res.body.path)).size < original.length)
  })

  it('limits width to 1600px, never enlarges, and strips all metadata', async () => {
    const wide = await send(await sharp({ create: { width: 4000, height: 1000, channels: 3, background: '#336699' } }).png().toBuffer(), 'wide.png', 'image/png')
    const wideMeta = await sharp(fs.readFileSync(onDisk(wide.body.path))).metadata()
    assert.equal(wideMeta.width, 1600)
    assert.equal(wideMeta.height, 400)

    const small = await send(await realPng(100, 60), 'small.png', 'image/png')
    const smallMeta = await sharp(fs.readFileSync(onDisk(small.body.path))).metadata()
    assert.equal(smallMeta.width, 100)

    const withGps = await send(await jpegWithExif(1200, 800))
    const meta = await sharp(fs.readFileSync(onDisk(withGps.body.path))).metadata()
    assert.equal(meta.exif, undefined, 'EXIF (GPS) must be gone')
    assert.equal(meta.icc, undefined)
    assert.equal(meta.orientation, undefined)
    assert.equal(meta.width, 800, 'EXIF rotation applied: the 1200x800 photo with orientation 6 is upright 800x1200')
  })

  it('refuses files that are not real images, whatever their name says', async () => {
    assert.equal((await send(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), 'a.jpg')).status, 400)
    assert.equal((await send(Buffer.from('just some text pretending to be a photo'), 'a.jpg')).status, 400)
    const png = await realPng()
    assert.equal((await send(png.subarray(0, 40), 'cut.png', 'image/png')).status, 400, 'a damaged file')
    const gif = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#fff' } }).gif().toBuffer()
    assert.equal((await send(gif, 'a.gif', 'image/gif')).status, 400, 'GIF is not accepted')
    assert.equal(fs.existsSync(ctx.config.uploadDir) ? fs.readdirSync(ctx.config.uploadDir).length : 0, 4, 'refused files are not kept (only the earlier good uploads)')
  })

  it('accepts files up to 10 MB and refuses bigger ones', async () => {
    const big = Buffer.concat([await realPng(), Buffer.alloc(10 * 1024 * 1024)])
    assert.equal((await send(big, 'big.png', 'image/png')).status, 413)
  })

  it('deletes the old photo file when a program photo is replaced', async () => {
    const first = (await send(await realPng())).body.path
    const created = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'processed', image_path: first, image_alt: 'A photo' }), cookie)
    const second = (await send(await realPng(50, 50))).body.path
    await patch(ctx.app, `/api/admin/programs/${created.body.program.id}`, { image_path: second, image_alt: 'New photo' }, cookie)
    assert.equal(fs.existsSync(onDisk(first)), false)
    assert.equal(fs.existsSync(onDisk(second)), true)
    await del(ctx.app, `/api/admin/programs/${created.body.program.id}`, cookie)
    assert.equal(fs.existsSync(onDisk(second)), false)
  })
})
