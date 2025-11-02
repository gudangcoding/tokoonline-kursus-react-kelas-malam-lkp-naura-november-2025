<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Http\Controllers\Controller;

class ShippingController extends Controller
{
    /**
     * Get list of provinces from RajaOngkir.
     */
    public function provinces()
    {
        $baseUrl = rtrim((string) config('services.rajaongkir.base_url', 'https://api.rajaongkir.com/starter'), '/');
        $endpoint = $baseUrl.'/province';
        $key = (string) config('services.rajaongkir.key');

        $response = Http::withHeaders(['key' => $key])->get($endpoint);

        if (!$response->ok()) {
            abort(422, 'Failed to fetch provinces');
        }

        $data = $response->json();
        $results = $data['rajaongkir']['results'] ?? [];

        $provinces = array_map(function ($p) {
            return [
                'id' => (int) ($p['province_id'] ?? 0),
                'name' => (string) ($p['province'] ?? ''),
            ];
        }, $results);

        return response()->json(['data' => $provinces]);
    }

    /**
     * Get list of cities from RajaOngkir, optionally filtered by province_id.
     */
    public function cities(Request $request)
    {
        $provinceId = $request->integer('province_id');
        $baseUrl = rtrim((string) config('services.rajaongkir.base_url', 'https://api.rajaongkir.com/starter'), '/');
        $endpoint = $baseUrl.'/city'.($provinceId ? ('?province='.$provinceId) : '');
        $key = (string) config('services.rajaongkir.key');

        $response = Http::withHeaders(['key' => $key])->get($endpoint);

        if (!$response->ok()) {
            abort(422, 'Failed to fetch cities');
        }

        $data = $response->json();
        $results = $data['rajaongkir']['results'] ?? [];

        $cities = array_map(function ($c) {
            $type = (string) ($c['type'] ?? '');
            $name = (string) ($c['city_name'] ?? '');
            return [
                'id' => (int) ($c['city_id'] ?? 0),
                'name' => trim($type.' '.$name),
                'type' => $type,
                'province_id' => isset($c['province_id']) ? (int) $c['province_id'] : null,
                'province' => (string) ($c['province'] ?? ''),
                'postal_code' => (string) ($c['postal_code'] ?? ''),
            ];
        }, $results);

        return response()->json(['data' => $cities]);
    }
}