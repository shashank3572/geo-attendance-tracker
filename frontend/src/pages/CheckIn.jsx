
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import MapView from '../components/MapView';
import api from '../api/axios';

const CheckIn = () => {

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState(null);

  const [todayStatus, setTodayStatus] = useState(null);

  const [userLocation, setUserLocation] = useState(null);

  const [officeSettings, setOfficeSettings] = useState(null);

  const [gettingLocation, setGettingLocation] = useState(false);

  const { user } = useAuth();


  useEffect(() => {
    loadInitialData();
  }, []);


  const loadInitialData = async () => {

    try {

      const [settingsRes, statusRes] =
        await Promise.all([
          api.get('/settings/office'),
          api.get('/attendance/today'),
        ]);

      setOfficeSettings(settingsRes.data);

      setTodayStatus(statusRes.data);

    } catch (err) {

      console.error(
        'Failed to load data',
        err
      );
    }
  };


  const handleGetLocation = () => {

    if (!navigator.geolocation) {

      setMessage({
        type: 'error',
        text:
          'Geolocation not supported by your browser.'
      });

      return;
    }

    setGettingLocation(true);

    setMessage(null);

    navigator.geolocation.getCurrentPosition(

      (position) => {

        const {
          latitude,
          longitude
        } = position.coords;

        setUserLocation({
          latitude,
          longitude
        });

        setGettingLocation(false);

        if (officeSettings) {

          const distance =
            calcDistance(
              latitude,
              longitude,
              officeSettings.latitude,
              officeSettings.longitude
            );

          const within =
            distance <=
            officeSettings.radius_meters;

          setMessage({
            type:
              within
                ? 'success'
                : 'warning',

            text:
              `📍 Location captured! You are ${distance}m from office. ` +
              (
                within
                  ? 'You are within the geofence ✅'
                  : 'You are OUTSIDE the geofence ❌'
              )
          });

        } else {

          setMessage({
            type: 'success',
            text: '📍 Location captured!'
          });
        }
      },

      (error) => {

        const msgs = {
          1:
            'Permission denied. Please allow location access.',
          2:
            'Location unavailable.',
          3:
            'Request timed out.'
        };

        setMessage({
          type: 'error',
          text:
            msgs[error.code] ||
            'Unable to get location.'
        });

        setGettingLocation(false);
      },

      {
        timeout: 10000,
        maximumAge: 0
      }
    );
  };


  const calcDistance = (
    lat1,
    lon1,
    lat2,
    lon2
  ) => {

    const R = 6371000;

    const φ1 =
      lat1 * Math.PI / 180;

    const φ2 =
      lat2 * Math.PI / 180;

    const Δφ =
      (lat2 - lat1) *
      Math.PI / 180;

    const Δλ =
      (lon2 - lon1) *
      Math.PI / 180;

    const a =
      Math.sin(Δφ / 2) **
        2 +

      Math.cos(φ1) *
        Math.cos(φ2) *

      Math.sin(Δλ / 2) **
        2;

    return Math.round(
      R * 2 *
      Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
      )
    );
  };


  const handleCheckIn = async () => {

    if (!userLocation) {

      setMessage({
        type: 'error',
        text:
          'Get your location first!'
      });

      return;
    }

    setLoading(true);

    try {

      const res =
        await api.post(
          '/attendance/check-in',
          {
            lat:
              userLocation.latitude,

            lng:
              userLocation.longitude,
          }
        );

      setMessage({
        type: 'success',

        text:
          `✅ ${res.data.message}`
      });

      await loadInitialData();

    } catch (err) {

      const msg =
        err.response?.data?.reason ||

        err.response?.data?.error ||

        'Check-in failed';

      setMessage({
        type: 'error',
        text: `❌ ${msg}`
      });

    } finally {

      setLoading(false);
    }
  };


  const handleCheckOut = async () => {

    if (!userLocation) {

      setMessage({
        type: 'error',
        text:
          'Get your location first!'
      });

      return;
    }

    setLoading(true);

    try {

      const res =
        await api.post(
          '/attendance/check-out',
          {
            lat:
              userLocation.latitude,

            lng:
              userLocation.longitude,
          }
        );

      setMessage({
        type: 'success',

        text:
          `🚪 ${res.data.message}
           — ${res.data.workingHours}h worked`
      });

      await loadInitialData();

    } catch (err) {

      const msg =
        err.response?.data?.error ||

        'Check-out failed';

      setMessage({
        type: 'error',
        text: `❌ ${msg}`
      });

    } finally {

      setLoading(false);
    }
  };


  return (

    <div className="min-h-screen bg-gray-50">

      {/* NAV */}
      <nav className="bg-white shadow-sm px-4 py-3 flex justify-between items-center">

        <Link
          to="/dashboard"
          className="flex items-center gap-2"
        >

          <span className="text-2xl">
            📍
          </span>

          <span className="font-bold text-gray-800">
            GeoSync
          </span>

        </Link>

        <span className="text-sm text-gray-500">
          {user?.name}
        </span>

      </nav>


      <div className="p-4 md:p-6 max-w-4xl mx-auto">

        <h1 className="text-2xl font-bold text-gray-800 mb-1">
          Check In / Check Out
        </h1>

        <p className="text-gray-500 text-sm mb-6">
          Welcome, {user?.name}
        </p>


        {/* STATUS */}
        {todayStatus && (

          <div
            className={`mb-4 p-4 rounded-lg border ${
              todayStatus.status ===
              'checked-in'

                ? 'bg-green-50 border-green-200 text-green-800'

                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >

            <p className="font-semibold">

              {
                todayStatus.status ===
                'checked-in'

                  ? '✅ You are currently checked in'

                  : '🏠 You are currently checked out'
              }

            </p>


            {todayStatus.checkInTime && (

              <p className="text-sm mt-1">

                In:
                {' '}

                {
                  new Date(
                    todayStatus.checkInTime
                  ).toLocaleTimeString('en-IN')
                }

              </p>

            )}


            {todayStatus.checkOutTime && (

              <p className="text-sm">

                Out:
                {' '}

                {
                  new Date(
                    todayStatus.checkOutTime
                  ).toLocaleTimeString('en-IN')
                }

              </p>

            )}


            {todayStatus.workingHours && (

              <p className="text-sm font-medium mt-1">

                {
                  todayStatus.workingHours
                }h worked

              </p>

            )}

          </div>

        )}


        {/* MAP */}
        <div className="mb-6">

          <h2 className="text-lg font-semibold text-gray-800 mb-3">
            📍 Geofence Map
          </h2>

          <MapView
            officeCoords={officeSettings}
            userCoords={userLocation}
            radiusMeters={
              officeSettings?.radius_meters || 100
            }
          />

        </div>


        {/* MESSAGE */}
        {message && (

          <div
            className={`mb-4 p-3 rounded-lg text-sm ${
              message.type === 'error'

                ? 'bg-red-50 text-red-700 border border-red-200'

                : message.type === 'warning'

                ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'

                : 'bg-green-50 text-green-700 border border-green-200'
            }`}
          >

            {message.text}

          </div>

        )}


        {/* BUTTONS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">

          {/* LOCATION */}
          <button
            onClick={handleGetLocation}

            disabled={gettingLocation}

            className="bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 text-sm"
          >

            {
              gettingLocation
                ? '📍 Getting...'
                : '📍 Get My Location'
            }

          </button>


          {/* CHECK IN */}
          <button
            onClick={handleCheckIn}

            disabled={
              loading ||
              !userLocation ||
              todayStatus?.status === 'checked-in'
            }

            className="bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 text-sm"
          >

            {
              loading
                ? 'Processing...'
                : '✅ Check In'
            }

          </button>


          {/* CHECK OUT */}
          <button
            onClick={handleCheckOut}

            disabled={
              loading ||
              !userLocation ||
              todayStatus?.status !== 'checked-in'
            }

            className="bg-red-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-600 transition disabled:opacity-50 text-sm"
          >

            {
              loading
                ? 'Processing...'
                : '🚪 Check Out'
            }

          </button>

        </div>


        {/* INFO */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 text-sm text-gray-600">

          <p className="font-semibold text-gray-700 mb-2">
            ℹ️ How it works
          </p>

          <ol className="space-y-1 list-decimal list-inside">

            <li>
              Click "Get My Location"
              to share your GPS position
            </li>

            <li>
              The map shows the office
              geofence circle
            </li>

            <li>
              Click "Check In"
              to mark attendance
            </li>

            <li>
              After check-in,
              you can check out anytime
            </li>

          </ol>

        </div>

      </div>

    </div>
  );
};

export default CheckIn;
