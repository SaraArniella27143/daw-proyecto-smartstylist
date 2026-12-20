<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesOutfitGarments;
use Illuminate\Foundation\Http\FormRequest;

class StoreOutfitRequest extends FormRequest
{
    use ValidatesOutfitGarments;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return array_merge([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'user_id' => ['prohibited'],
        ], $this->outfitGarmentRules());
    }
}
