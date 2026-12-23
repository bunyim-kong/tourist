<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class ContactController extends Controller
{
    public function index()
    {
        return DB::table('contact_messages')->orderByDesc('id')->get();
    }

    public function destroy(int $id)
    {
        abort_unless(DB::table('contact_messages')->where('id', $id)->delete(), 404);

        return response()->noContent();
    }
}
