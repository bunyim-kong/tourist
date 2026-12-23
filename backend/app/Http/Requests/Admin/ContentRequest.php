<?php

namespace App\Http\Requests\Admin;

use App\Models\HeroSlide;
use App\Models\SiteContent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContentRequest extends FormRequest
{
    public function rules(): array
    {
        $class = $this->route()->getController()::MODEL;
        $model = new $class;
        $id = $this->route('id');
        $rules = [];
        $image = ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'extensions:jpg,jpeg,png,webp', 'max:4096'];
        foreach ($model->getFillable() as $field) {
            $rules[$field] = match ($field) {
                'slug','key' => ['required', 'string', 'max:150', $field === 'slug' ? 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/' : 'regex:/^[a-zA-Z0-9_.-]+$/', Rule::unique($model->getTable(), $field)->ignore((int) $id)],
                'province_id' => [($class === HeroSlide::class ? 'nullable' : 'required'), 'integer', 'exists:provinces,id'],
                'hotel_id' => 'required|integer|exists:hotels,id',
                'price_usd' => 'required|numeric|decimal:0,2|min:0|max:9999999999.99',
                'max_guests' => 'required|integer|min:1|max:65535',
                'quantity' => 'required|integer|min:1|max:1000000',
                'sort_order' => 'sometimes|integer|min:0|max:2147483647',
                'discount_percent' => 'sometimes|integer|between:0,100',
                'rating' => 'sometimes|numeric|between:0,5',
                'is_active','is_popular' => 'sometimes|boolean',
                'link' => ['nullable', 'string', 'max:255', 'regex:~^/(?!/)[a-zA-Z0-9/_#?=&.-]*$~'],
                'image','path' => [$id ? 'sometimes' : 'required', ...$image],
                'name_en','title_en' => 'nullable|string|max:255',
                'description_en','text_en','answer_en','question_en','value_en' => 'nullable|string|max:15000',
                'description_km','answer_km','question_km','text_km' => 'required|string|max:15000',
                'value_km' => 'required_without:image|nullable|string|max:15000',
                default => 'required|string|max:255',
            };
            if ($id && ! in_array($field, ['image', 'path'])) {
                $rules[$field] = is_array($rules[$field]) ? ['sometimes', ...$rules[$field]] : 'sometimes|'.$rules[$field];
            }
        }
        if ($class === SiteContent::class) {
            $rules['image'] = ['sometimes', ...$image];
        }

        return $rules;
    }
}
