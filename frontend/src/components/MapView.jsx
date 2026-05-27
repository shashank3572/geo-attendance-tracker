
import React, { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  useMap
} from 'react-leaflet';

import L from 'leaflet';

import 'leaflet/dist/leaflet.css';


// Fix marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',

  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',

  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});


// Recenter map when center changes
function ChangeMapView({ center }) {

  const map = useMap();

  useEffect(() => {

    if (center) {
      map.setView(center, 16);
    }

  }, [center, map]);

  return null;
}


const MapView = ({
  officeCoords,
  userCoords,
  radiusMeters = 100
}) => {

  const [mapCenter, setMapCenter] = useState(null);


  // Safe number conversion
  const safeNum = (value) => {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  };


  useEffect(() => {

    if (
      officeCoords &&
      officeCoords.latitude !== undefined &&
      officeCoords.longitude !== undefined
    ) {

      setMapCenter([
        safeNum(officeCoords.latitude),
        safeNum(officeCoords.longitude)
      ]);

    } else if (
      userCoords &&
      userCoords.latitude !== undefined &&
      userCoords.longitude !== undefined
    ) {

      setMapCenter([
        safeNum(userCoords.latitude),
        safeNum(userCoords.longitude)
      ]);

    }

  }, [officeCoords, userCoords]);


  if (!mapCenter) {

    return (
      <div className="bg-gray-100 rounded-lg p-8 text-center text-gray-500">

        <div className="mb-2">📍</div>

        <p>Loading map...</p>

        <p className="text-xs mt-2">
          Office location not set yet
        </p>

      </div>
    );
  }


  const officePosition =
    officeCoords &&
    officeCoords.latitude !== undefined
      ? [
          safeNum(officeCoords.latitude),
          safeNum(officeCoords.longitude)
        ]
      : null;


  const userPosition =
    userCoords &&
    userCoords.latitude !== undefined
      ? [
          safeNum(userCoords.latitude),
          safeNum(userCoords.longitude)
        ]
      : null;


  // Distance calculation
  let distance = null;

  if (officePosition && userPosition) {

    const R = 6371000;

    const φ1 =
      (officePosition[0] * Math.PI) / 180;

    const φ2 =
      (userPosition[0] * Math.PI) / 180;

    const Δφ =
      (
        (userPosition[0] - officePosition[0]) *
        Math.PI
      ) / 180;

    const Δλ =
      (
        (userPosition[1] - officePosition[1]) *
        Math.PI
      ) / 180;

    const a =
      Math.sin(Δφ / 2) *
        Math.sin(Δφ / 2) +

      Math.cos(φ1) *
        Math.cos(φ2) *

      Math.sin(Δλ / 2) *
        Math.sin(Δλ / 2);

    const c =
      2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
      );

    distance = Math.round(R * c);
  }


  return (

    <div className="rounded-lg overflow-hidden shadow-lg">

      <MapContainer
        center={mapCenter}
        zoom={16}
        style={{
          height: '350px',
          width: '100%'
        }}
        className="z-0"
      >

        <ChangeMapView center={mapCenter} />

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

          attribution='&copy; OpenStreetMap'
        />


        {/* Office Circle */}
        {officePosition && (

          <>

            <Circle
              center={officePosition}
              radius={radiusMeters}

              pathOptions={{
                color: '#3b82f6',
                fillColor: '#93c5fd',
                fillOpacity: 0.3,
                weight: 2
              }}
            >

              <Popup>

                <div className="text-center">

                  <strong>
                    🏢 Office Location
                  </strong>

                  <br />

                  Radius: {radiusMeters}m

                  <br />

                  {distance !== null && (

                    <span
                      className={
                        distance <= radiusMeters
                          ? 'text-green-600'
                          : 'text-red-600'
                      }
                    >
                      You are {distance}m away
                    </span>

                  )}

                </div>

              </Popup>

            </Circle>


            {/* Office Marker */}
            <Marker position={officePosition}>

              <Popup>

                <strong>🏢 Office</strong>

                <br />

                Lat:
                {' '}
                {safeNum(
                  officePosition[0]
                ).toFixed(6)}

                <br />

                Lng:
                {' '}
                {safeNum(
                  officePosition[1]
                ).toFixed(6)}

              </Popup>

            </Marker>

          </>

        )}


        {/* User Marker */}
        {userPosition && (

          <Marker position={userPosition}>

            <Popup>

              <strong>
                📍 Your Location
              </strong>

              <br />

              Lat:
              {' '}
              {safeNum(
                userPosition[0]
              ).toFixed(6)}

              <br />

              Lng:
              {' '}
              {safeNum(
                userPosition[1]
              ).toFixed(6)}

              <br />

              {distance !== null && (
                <span>
                  {distance}m from office
                </span>
              )}

            </Popup>

          </Marker>

        )}

      </MapContainer>


      <div className="bg-gray-50 p-2 text-xs text-center text-gray-500 border-t">

        🔵 Blue circle = Office geofence
        ({radiusMeters}m radius)

        {' | '}

        📍 Office

        {' | '}

        📌 You

        {distance !== null && (

          <span className="ml-2 font-medium">

            {distance <= radiusMeters
              ? '✅'
              : '❌'}

            {' '}
            Distance: {distance}m

          </span>

        )}

      </div>

    </div>
  );
};

export default MapView;
