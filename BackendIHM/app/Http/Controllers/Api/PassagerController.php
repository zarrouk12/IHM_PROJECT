<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePassagerRequest;
use App\Http\Requests\UpdatePassagerRequest;
use App\Http\Resources\PassagerCollection;
use App\Http\Resources\PassagerResource;
use App\Models\User;

class PassagerController extends Controller
{
    use ApiResponse;

    private array $relations = ['reservations', 'commentaires', 'notesDonnees'];

    public function index()
    {
        $passagers = User::query()->where('role', 'passager')->with($this->relations)->latest()->get();

        return $this->successResponse((new PassagerCollection($passagers))->resolve(), 'Liste des passagers recuperee.');
    }

    public function store(StorePassagerRequest $request)
    {
        $payload = $request->validated();
        $payload['role'] = 'passager';
        $passager = User::create($payload);
        $passager->load($this->relations);

        return $this->successResponse((new PassagerResource($passager))->resolve(), 'Passager cree avec succes.', 201);
    }

    public function show(int $passager)
    {
        $passager = User::query()->where('role', 'passager')->with($this->relations)->findOrFail($passager);
        $passager->load($this->relations);

        return $this->successResponse((new PassagerResource($passager))->resolve(), 'Passager recupere avec succes.');
    }

    public function update(UpdatePassagerRequest $request, int $passager)
    {
        $passager = User::query()->where('role', 'passager')->findOrFail($passager);
        $passager->update($request->validated());

        return $this->successResponse((new PassagerResource($passager->fresh()->load($this->relations)))->resolve(), 'Passager mis a jour avec succes.');
    }

    public function destroy(int $passager)
    {
        $passager = User::query()->where('role', 'passager')->findOrFail($passager);
        $passager->delete();

        return $this->successResponse(null, 'Passager supprime avec succes.');
    }
}
