<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesOutfitGarments;
use Illuminate\Foundation\Http\FormRequest;

class ReplaceOutfitGarmentsRequest extends FormRequest
{
    use ValidatesOutfitGarments;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return $this->outfitGarmentRules(required: true);
    }
}
