<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreConducteurRequest;
use App\Http\Requests\UpdateConducteurRequest;
use App\Http\Resources\ConducteurCollection;
use App\Http\Resources\ConducteurResource;
use App\Models\User;

class ConducteurController extends Controller
{
    use ApiResponse;

    private array $relations = ['annoncesPubliees', 'notesRecues'];

    public function index()
    {
        $conducteurs = User::query()->where('role', 'conducteur')->with($this->relations)->latest()->get();

        return $this->successResponse((new ConducteurCollection($conducteurs))->resolve(), 'Liste des conducteurs recuperee.');
    }

    public function store(StoreConducteurRequest $request)
    {
        $payload = $request->validated();
        $payload['role'] = 'conducteur';
        $conducteur = User::create($payload);
        $conducteur->load($this->relations);

        return $this->successResponse((new ConducteurResource($conducteur))->resolve(), 'Conducteur cree avec succes.', 201);
    }

    public function show(int $conducteur)
    {
        $conducteur = User::query()->where('role', 'conducteur')->with($this->relations)->findOrFail($conducteur);
        $conducteur->load($this->relations);

        return $this->successResponse((new ConducteurResource($conducteur))->resolve(), 'Conducteur recupere avec succes.');
    }

    public function update(UpdateConducteurRequest $request, int $conducteur)
    {
        $conducteur = User::query()->where('role', 'conducteur')->findOrFail($conducteur);
        $conducteur->update($request->validated());

        return $this->successResponse((new ConducteurResource($conducteur->fresh()->load($this->relations)))->resolve(), 'Conducteur mis a jour avec succes.');
    }

    public function destroy(int $conducteur)
    {
        $conducteur = User::query()->where('role', 'conducteur')->findOrFail($conducteur);
        $conducteur->delete();

        return $this->successResponse(null, 'Conducteur supprime avec succes.');
    }
}
