package com.taskorbit.controller;

import com.taskorbit.model.BoardModel;
import com.taskorbit.model.BoardModel.Store;
import com.taskorbit.model.BoardModel.Ticket;
import com.taskorbit.model.TrackerModel;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Trackers section. */
@RestController
@RequestMapping("/api/trackers")
@CrossOrigin
public class TrackerController {

    private final Store store;

    public TrackerController(Store store) {
        this.store = store;
    }

    // GET /api/trackers  ->  [{ "name": "DEFECT", "ticketCount": 2 }, ...]
    @GetMapping
    public List<TrackerModel> list() {
        List<Ticket> all = store.findAll(null, null, null, null, null, null);
        return BoardModel.TYPES.stream()
                .map(type -> new TrackerModel(type,
                        (int) all.stream().filter(t -> type.equals(t.type())).count()))
                .toList();
    }
}
