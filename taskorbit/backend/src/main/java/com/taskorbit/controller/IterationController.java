package com.taskorbit.controller;

import com.taskorbit.model.BoardModel.Store;
import com.taskorbit.model.IterationModel.Iteration;
import com.taskorbit.model.IterationModel.IterationRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Iterations section: sprint folders. */
@RestController
@RequestMapping("/api/iterations")
@CrossOrigin
public class IterationController {

    private final Store store;

    public IterationController(Store store) {
        this.store = store;
    }

    // GET /api/iterations  (sprint folders; Backlog is not in this list, it is iterationId = null)
    @GetMapping
    public List<Iteration> list() {
        return store.iterations();
    }

    // POST /api/iterations  (New Sprint Folder)
    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody IterationRequest request) {
        String error = check(request, null);
        if (error != null) return badRequest(error);
        return ResponseEntity.status(HttpStatus.CREATED).body(store.addIteration(request));
    }

    // PUT /api/iterations/2  (Edit Sprint Folder)
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable long id, @Valid @RequestBody IterationRequest request) {
        String error = check(request, id);
        if (error != null) return badRequest(error);
        return store.updateIteration(id, request)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> notFound(id));
    }

    // DELETE /api/iterations/2  (its tickets go back to the Backlog)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable long id) {
        if (!store.deleteIteration(id)) return notFound(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Sprint folder deleted."));
    }

    private String check(IterationRequest r, Long exceptId) {
        if (r.endDate().isBefore(r.startDate()))
            return "End date must be on or after the start date.";
        if (store.iterationNameTaken(r.name(), exceptId))
            return "A sprint folder with this name already exists.";
        return null;
    }

    private ResponseEntity<?> badRequest(String message) {
        return ResponseEntity.badRequest().body(Map.of("success", false, "message", message));
    }

    private ResponseEntity<?> notFound(long id) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("success", false, "message", "Sprint folder " + id + " not found."));
    }
}
