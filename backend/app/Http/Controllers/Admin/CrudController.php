<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ContentRequest;
use App\Models\Hotel;
use App\Models\Province;
use App\Models\Room;
use App\Models\SiteContent;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

abstract class CrudController extends Controller
{
    public function index()
    {
        return static::MODEL::orderByDesc('id')->get();
    }

    public function show(int $id)
    {
        return static::MODEL::findOrFail($id);
    }

    public function store(ContentRequest $request)
    {
        return $this->save($request, new (static::MODEL));
    }

    public function update(ContentRequest $request, int $id)
    {
        return $this->save($request, $this->show($id));
    }

    private function save(ContentRequest $request, $model)
    {
        $data = $request->validated();
        if ($model instanceof Room && $model->exists && isset($data['hotel_id']) && $model->hotel_id != (int) $data['hotel_id'] && $model->bookings()->exists()) {
            throw ValidationException::withMessages(['hotel_id' => 'Booked rooms cannot change hotels.']);
        }
        $stored = null;
        foreach (['image', 'path'] as $key) {
            if (! isset($data[$key])) {
                continue;
            }
            $stored = $request->file($key)->store('uploads', 'public');
            abort_unless($stored, 500, 'Image storage failed.');
            unset($data[$key]);
            $data[$model instanceof SiteContent ? 'value_km' : $key] = $stored;
        }
        try {
            $new = ! $model->exists;
            DB::transaction(function () use ($model, $data) {
                $previous = $model instanceof Province ? $model->slug : null;
                $model->fill($data)->save();
                if ($model instanceof Province && $previous && $previous !== $model->slug) {
                    $model->heroSlides()->where('link', '/provinces/'.$previous)->update(['link' => '/provinces/'.$model->slug]);
                }
            });

            return response()->json($model->refresh(), $new ? 201 : 200);
        } catch (\Throwable $e) {
            if ($stored) {
                Storage::disk('public')->delete($stored);
            }
            throw $e;
        }
    }

    public function destroy(int $id)
    {
        return DB::transaction(function () use ($id) {
            $model = static::MODEL::lockForUpdate()->findOrFail($id);
            if ($model instanceof Province && ($model->places()->exists() || $model->hotels()->exists() || $model->heroSlides()->exists())) {
                throw ValidationException::withMessages(['province' => 'Move related records before deleting this province.']);
            }
            if (($model instanceof Room && $model->bookings()->exists()) || ($model instanceof Hotel && $model->rooms()->whereHas('bookings')->exists())) {
                $model->update(['is_active' => false]);

                return ['deactivated' => true];
            }
            if ($model instanceof Hotel) {
                $model->rooms()->delete();
            }
            $model->delete();

            return response()->noContent();
        }, 3);
    }
}
