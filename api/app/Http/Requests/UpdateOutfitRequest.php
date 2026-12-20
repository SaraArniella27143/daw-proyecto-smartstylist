<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesOutfitGarments;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateOutfitRequest extends FormRequest
{
    use ValidatesOutfitGarments;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return array_merge([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'user_id' => ['prohibited'],
        ], $this->outfitGarmentRules());
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isEmpty() && $this->safe()->keys() === []) {
                    $validator->errors()->add('name', 'Debe proporcionar al menos un campo para actualizar.');
                }
            },
        ];
    }
}
