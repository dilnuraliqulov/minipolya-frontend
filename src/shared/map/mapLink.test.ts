import { describe, expect, it } from 'vitest'
import {
  googleMapsLink,
  googleRouteLink,
  isInUzbekistan,
  mapLink,
  yandexGoLink,
  yandexMapsLink,
  yandexRouteLink,
} from './mapLink'

describe('mapLink — "Xaritada ochish"', () => {
  it('points OpenStreetMap at the coordinates when the stadium has them', () => {
    expect(mapLink({ latitude: 41.28, longitude: 69.2, address: 'x' })).toBe(
      'https://www.openstreetmap.org/?mlat=41.28&mlon=69.2#map=17/41.28/69.2',
    )
  })

  it('searches the address otherwise', () => {
    expect(mapLink({ address: 'Bunyodkor koʻchasi 12' })).toBe(
      'https://www.openstreetmap.org/search?query=Bunyodkor%20ko%CA%BBchasi%2012',
    )
  })
})

describe('Yandex and Google links', () => {
  it('puts a Yandex pin, longitude first', () => {
    expect(yandexMapsLink(41.2995, 69.2401)).toBe(
      'https://yandex.uz/maps/?pt=69.2401,41.2995&z=17&l=map',
    )
  })

  it('searches the point on Google', () => {
    expect(googleMapsLink(41.2995, 69.2401)).toBe(
      'https://www.google.com/maps/search/?api=1&query=41.2995,69.2401',
    )
  })
})

describe('route links — "Yoʻnalishni koʻrsatish"', () => {
  it('routes to the point on Yandex from the current location, latitude first', () => {
    expect(yandexRouteLink(41.31, 69.27)).toBe(
      'https://yandex.uz/maps/?rtext=~41.31,69.27&rtt=auto',
    )
  })

  it('asks Google for directions to the point', () => {
    expect(googleRouteLink(41.31, 69.27)).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=41.31,69.27',
    )
  })
})

describe('yandexGoLink — a taxi to the pitch', () => {
  it('sets the point as the destination in Yandex Go, with its documented tracking id', () => {
    expect(yandexGoLink(41.28, 69.2)).toBe(
      'https://3.redirect.appmetrica.yandex.com/route?end-lat=41.28&end-lon=69.2&appmetrica_tracking_id=1178268795219780156',
    )
  })

  it('leaves the start to the app, and passes the language', () => {
    const url = new URL(yandexGoLink(41.311081, 69.240562, 'uz'))
    expect(url.searchParams.get('end-lat')).toBe('41.311081')
    expect(url.searchParams.get('end-lon')).toBe('69.240562')
    expect(url.searchParams.get('lang')).toBe('uz')
    expect(url.searchParams.has('start-lat')).toBe(false)
    expect(url.searchParams.has('start-lon')).toBe(false)
  })
})

describe('isInUzbekistan', () => {
  it.each([
    [41.2995, 69.2401, true],
    [37.1, 55.9, true],
    [45.6, 73.2, true],
    [37.09, 69.2, false],
    [41.3, 73.21, false],
    [55.75, 37.62, false],
  ])('%f, %f → %s', (lat, lon, inside) => {
    expect(isInUzbekistan(lat, lon)).toBe(inside)
  })
})
