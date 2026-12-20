<?php

namespace App\Http\Requests\Concerns;

trait ValidatesOutfitGarments
{
    protected function outfitGarmentRules(bool $required = false): array
    {
        return [
            'garments' => [$required ? 'present' : 'sometimes', 'array', 'max:50'],
            'garments.*' => ['required', 'array'],
            'garments.*.garment_id' => ['required', 'integer', 'min:1', 'distinct', 'exists:garments,id'],
            'garments.*.is_primary' => ['required', 'boolean'],
            'garments.*.note' => ['sometimes', 'nullable', 'string', 'max:255'],
        ];
    }
}
