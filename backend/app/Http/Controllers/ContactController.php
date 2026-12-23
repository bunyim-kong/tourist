<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:255', 'email' => 'required|email|max:255', 'phone' => 'nullable|string|max:30', 'message' => 'required|string|max:5000']);
        DB::table('contact_messages')->insert($data + ['created_at' => now(), 'updated_at' => now()]);

        return response()->noContent();
    }
}
